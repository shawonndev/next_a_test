import app from "./app";
import { initDB } from "./config/db";
import config from "./config/env";

const main=()=>{

    initDB()

    app.listen(config.PORT,()=>{
        console.log("Server started...");
        
    })
}

main() 