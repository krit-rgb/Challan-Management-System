
import 'dotenv/config'
import connectDB from './config/db.js';
import app from './app.js';

const SERVER_PORT = process.env.PORT || 5000;

const startServer = async () =>{
  try {
    await connectDB();
    app.listen(SERVER_PORT, () => {
      console.log(`server running on port ${SERVER_PORT}`);

    });
  } catch(error){
    console.error("failed to start server", error);
    process.exit(1);
  }
};
startServer();