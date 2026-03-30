export namespace client {
	
	export class Agent {
	    id: string;
	    name: string;
	    model: string;
	    capabilities: string[];
	
	    static createFrom(source: any = {}) {
	        return new Agent(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.name = source["name"];
	        this.model = source["model"];
	        this.capabilities = source["capabilities"];
	    }
	}
	export class Session {
	    id: string;
	    name: string;
	    created_at: number;
	    updated_at: number;
	    message_count: number;
	
	    static createFrom(source: any = {}) {
	        return new Session(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.name = source["name"];
	        this.created_at = source["created_at"];
	        this.updated_at = source["updated_at"];
	        this.message_count = source["message_count"];
	    }
	}

}

