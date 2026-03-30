package client

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"strings"
	"sync"
	"time"

	"github.com/gorilla/websocket"
)

type WailsClient struct {
	conn       *websocket.Conn
	url        string
	token      string
	clientInfo ClientInfo
	mu         sync.RWMutex

	onMessage     func(msg WailsMessage)
	onConnect     func()
	onDisconnect  func()
	onError       func(err error)
	onTypingStart func()
	onTypingStop  func()
}

type ClientInfo struct {
	Name    string `json:"name"`
	Version string `json:"version"`
	OS      string `json:"os"`
}

type WailsMessage struct {
	Type      string          `json:"type"`
	ID        string          `json:"id,omitempty"`
	SessionID string          `json:"session_id,omitempty"`
	Timestamp int64           `json:"timestamp,omitempty"`
	Payload   json.RawMessage `json:"payload,omitempty"`
}

type Agent struct {
	ID           string   `json:"id"`
	Name         string   `json:"name"`
	Model        string   `json:"model"`
	Capabilities []string `json:"capabilities"`
}

type Session struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	CreatedAt    int64  `json:"created_at"`
	UpdatedAt    int64  `json:"updated_at"`
	MessageCount int    `json:"message_count"`
}

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true
	},
}

func NewWailsClient(url, token string, clientInfo ClientInfo) *WailsClient {
	return &WailsClient{
		url:        url,
		token:      token,
		clientInfo: clientInfo,
	}
}

func (c *WailsClient) Connect(ctx context.Context) error {
	header := http.Header{}
	header.Set("Authorization", "Bearer "+c.token)

	wsURL := c.url
	if strings.HasPrefix(wsURL, "http://") {
		wsURL = "ws://" + strings.TrimPrefix(wsURL, "http://")
	} else if strings.HasPrefix(wsURL, "https://") {
		wsURL = "wss://" + strings.TrimPrefix(wsURL, "https://")
	} else if !strings.HasPrefix(wsURL, "ws://") && !strings.HasPrefix(wsURL, "wss://") {
		wsURL = "ws://" + wsURL
	}
	if !strings.HasSuffix(wsURL, "/wails/ws") {
		wsURL = strings.TrimSuffix(wsURL, "/") + "/wails/ws"
	}

	log.Printf("[Client] Attempting to connect to: %s", wsURL)
	log.Printf("[Client] Token: %s", c.token[:min(10, len(c.token))]+"...")

	conn, resp, err := websocket.DefaultDialer.DialContext(ctx, wsURL, header)
	if err != nil {
		log.Printf("[Client] Dial error: %v", err)
		if resp != nil {
			log.Printf("[Client] Response status: %s", resp.Status)
			body, _ := io.ReadAll(resp.Body)
			log.Printf("[Client] Response body: %s", string(body))
		}
		return fmt.Errorf("failed to connect to %s: %w", wsURL, err)
	}

	c.mu.Lock()
	c.conn = conn
	c.mu.Unlock()

	go c.readLoop(ctx)

	connectMsg := WailsMessage{
		Type: "connect",
		Payload: mustMarshal(map[string]interface{}{
			"client_info": c.clientInfo,
		}),
	}

	return c.Send(connectMsg)
}

func (c *WailsClient) Disconnect() {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.conn != nil {
		c.conn.Close()
		c.conn = nil
	}
}

func (c *WailsClient) IsConnected() bool {
	c.mu.RLock()
	defer c.mu.RUnlock()
	return c.conn != nil
}

func (c *WailsClient) Send(msg WailsMessage) error {
	c.mu.RLock()
	conn := c.conn
	c.mu.RUnlock()

	if conn == nil {
		return fmt.Errorf("not connected")
	}

	msg.Timestamp = time.Now().UnixMilli()
	return conn.WriteJSON(msg)
}

func (c *WailsClient) readLoop(ctx context.Context) {
	defer func() {
		c.mu.Lock()
		if c.conn != nil {
			c.conn.Close()
			c.conn = nil
		}
		c.mu.Unlock()
		if c.onDisconnect != nil {
			c.onDisconnect()
		}
	}()

	for {
		select {
		case <-ctx.Done():
			return
		default:
		}

		_, data, err := c.conn.ReadMessage()
		if err != nil {
			if c.onError != nil {
				c.onError(err)
			}
			return
		}

		var msg WailsMessage
		if err := json.Unmarshal(data, &msg); err != nil {
			continue
		}

		switch msg.Type {
		case "connected":
			if c.onConnect != nil {
				c.onConnect()
			}
		case "message.delta", "message.complete":
			if c.onMessage != nil {
				c.onMessage(msg)
			}
		case "typing.start":
			if c.onTypingStart != nil {
				c.onTypingStart()
			}
		case "typing.stop":
			if c.onTypingStop != nil {
				c.onTypingStop()
			}
		case "error":
			if c.onMessage != nil {
				c.onMessage(msg)
			}
		}
	}
}

func (c *WailsClient) ListAgents() ([]Agent, error) {
	msg := WailsMessage{
		Type: "agent.list",
	}
	if err := c.Send(msg); err != nil {
		return nil, err
	}
	return []Agent{{
		ID:           "default",
		Name:         "Default Agent",
		Model:        "gpt-4",
		Capabilities: []string{"chat", "tools"},
	}}, nil
}

func (c *WailsClient) ListSessions() ([]Session, error) {
	msg := WailsMessage{
		Type: "session.list",
	}
	if err := c.Send(msg); err != nil {
		return nil, err
	}
	return []Session{}, nil
}

func (c *WailsClient) CreateSession(name string) (*Session, error) {
	payload := map[string]interface{}{}
	if name != "" {
		payload["name"] = name
	}
	msg := WailsMessage{
		Type:    "session.create",
		Payload: mustMarshal(payload),
	}
	if err := c.Send(msg); err != nil {
		return nil, err
	}
	return &Session{
		ID:        "new-session",
		Name:      name,
		CreatedAt: time.Now().UnixMilli(),
		UpdatedAt: time.Now().UnixMilli(),
	}, nil
}

func (c *WailsClient) SendMessage(content string) error {
	msg := WailsMessage{
		Type:      "message.send",
		SessionID: "current",
		Payload:   mustMarshal(map[string]string{"content": content}),
	}
	return c.Send(msg)
}

func (c *WailsClient) OnMessage(handler func(msg WailsMessage)) {
	c.onMessage = handler
}

func (c *WailsClient) OnConnect(handler func()) {
	c.onConnect = handler
}

func (c *WailsClient) OnDisconnect(handler func()) {
	c.onDisconnect = handler
}

func (c *WailsClient) OnError(handler func(err error)) {
	c.onError = handler
}

func (c *WailsClient) OnTypingStart(handler func()) {
	c.onTypingStart = handler
}

func (c *WailsClient) OnTypingStop(handler func()) {
	c.onTypingStop = handler
}

func mustMarshal(v interface{}) json.RawMessage {
	data, _ := json.Marshal(v)
	return data
}
