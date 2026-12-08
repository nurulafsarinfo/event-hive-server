class App_error extends Error {
    public status_code : number
    
    constructor(status_code: number, message: string) {
        super(message);

        this.status_code = status_code;

        Error.captureStackTrace(this, this.constructor)
    }
}

export default App_error;