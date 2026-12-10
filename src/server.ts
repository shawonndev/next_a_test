import app from "./app";
import { initDB } from "./config/db";
import config from "./config/env";

const main=async()=>{

    initDB() 

    app.listen(config.PORT,()=>{
        console.log(`Server started at port ${config.PORT}`);
        
    })
}

main() 