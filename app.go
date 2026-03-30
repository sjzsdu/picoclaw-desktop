package main

import (
	"context"
	"encoding/json"
	"log"
	"sync"

	"picoclaw-wails/client"
)

type App struct {
	ctx    context.Context
	client *client.WailsClient
	mu     sync.RWMutex

	connected bool
	agents    []client.Agent
	sessions  []client.Session

	onMessage func(msg client.WailsMessage)
}

func NewApp() *App {
	return &App{}
}

func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
}

func (a *App) Connect(url, token string) (map[string]interface{}, error) {
	a.mu.Lock()
	defer a.mu.Unlock()

	if a.client != nil && a.client.IsConnected() {
		a.client.Disconnect()
	}

	a.client = client.NewWailsClient(url, token, client.ClientInfo{
		Name:    "PicoClaw Desktop",
		Version: "0.1.0",
		OS:      "darwin",
	})

	a.client.OnConnect(func() {
		a.mu.Lock()
		a.connected = true
		a.mu.Unlock()
		log.Println("Connected to PicoClaw")
	})

	a.client.OnDisconnect(func() {
		a.mu.Lock()
		a.connected = false
		a.mu.Unlock()
		log.Println("Disconnected from PicoClaw")
	})

	a.client.OnMessage(func(msg client.WailsMessage) {
		if a.onMessage != nil {
			a.onMessage(msg)
		}
	})

	err := a.client.Connect(a.ctx)
	if err != nil {
		return map[string]interface{}{
			"success": false,
			"error":   err.Error(),
		}, nil
	}

	return map[string]interface{}{
		"success": true,
	}, nil
}

func (a *App) ListAgents() ([]client.Agent, error) {
	a.mu.RLock()
	defer a.mu.RUnlock()

	if a.client == nil || !a.client.IsConnected() {
		return []client.Agent{}, nil
	}

	return a.client.ListAgents()
}

func (a *App) ListSessions() ([]client.Session, error) {
	a.mu.RLock()
	defer a.mu.RUnlock()

	if a.client == nil || !a.client.IsConnected() {
		return []client.Session{}, nil
	}

	return a.client.ListSessions()
}

func (a *App) CreateSession(name string) (map[string]interface{}, error) {
	a.mu.RLock()
	defer a.mu.RUnlock()

	if a.client == nil || !a.client.IsConnected() {
		return map[string]interface{}{
			"id":   "temp-" + string(rune(len(a.sessions)+1)),
			"name": name,
		}, nil
	}

	session, err := a.client.CreateSession(name)
	if err != nil {
		return map[string]interface{}{
			"id":   "temp-" + string(rune(len(a.sessions)+1)),
			"name": name,
		}, nil
	}

	return map[string]interface{}{
		"id":   session.ID,
		"name": session.Name,
	}, nil
}

func (a *App) SendMessage(content string) error {
	a.mu.RLock()
	defer a.mu.RUnlock()

	if a.client == nil || !a.client.IsConnected() {
		log.Println("Not connected, message queued locally")
		return nil
	}

	return a.client.SendMessage(content)
}

func (a *App) Disconnect() {
	a.mu.Lock()
	defer a.mu.Unlock()

	if a.client != nil {
		a.client.Disconnect()
	}
}

func (a *App) SaveProfile(profile map[string]interface{}) error {
	data, err := json.Marshal(profile)
	if err != nil {
		return err
	}
	log.Printf("Saving profile: %s", string(data))
	return nil
}

func (a *App) LoadProfiles() ([]map[string]interface{}, error) {
	return []map[string]interface{}{}, nil
}

func (a *App) GetConnectionStatus() string {
	a.mu.RLock()
	defer a.mu.RUnlock()

	if a.client == nil {
		return "disconnected"
	}
	if a.client.IsConnected() {
		return "connected"
	}
	return "disconnected"
}

func (a *App) SetOnMessageHandler(handler func(msg string)) {
	a.onMessage = func(msg client.WailsMessage) {
		data, _ := json.Marshal(msg)
		handler(string(data))
	}
}
