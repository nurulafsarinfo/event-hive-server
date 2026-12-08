import app from "./app";
import { initDB } from "./config/db";
import config from "./config/env";


const start_server = async () => {
    await initDB();

    app.listen(config.port, () => {
        console.log(`Server is running on PORT ${config.port}`)
    })
}

start_server();