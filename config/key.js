require("dotenv").config()

module.exports={
    defaultDatabase: process.env.DEFAULT_DB_URI,
    apps: {
        "3d88dae8-5904-40e9-b314-4906bc064bed": process.env.APP1_DB_URI,
        "1573c1d7-e7ca-4d5f-885f-5c6f76e2265b": process.env.APP2_DB_URI,
      },
      defaultDatabase: process.env.DEFAULT_DB_URI,
      jwt: {
        accessSecret: process.env.ACCESS_TOKEN_SECRET_USER,
        refreshSecret: process.env.REFRESH_TOKEN_SECRET,
      },
    
    jwt:{
        accessSecret:process.env.ACCESS_TOKEN_SECRET_USER
    }
}