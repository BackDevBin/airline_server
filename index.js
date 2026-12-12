
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB connection
const uri = `mongodb+srv://${encodeURIComponent(process.env.Db_user)}:${encodeURIComponent(process.env.Db_pass)}@cluster0.64cauca.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

let dbConnection;

const connectDB = async () => {
  if (!dbConnection) {
    dbConnection = client.connect().catch((error) => {
      dbConnection = null;
      throw error;
    });
  }

  await dbConnection;
};

// Ensure database connection before handling API requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("MongoDB connection error:", error);
    res.status(500).send({ message: "Database connection failed" });
  }
});

// Database collections
const hotFlightCollection = client
  .db("AirlineDb")
  .collection("flight_info");

const TicketCollection = client
  .db("AirlineDb")
  .collection("Ticket_info");

const SearchFlightCollection = client
  .db("AirlineDb")
  .collection("flight_Shedule");

// Home route
app.get("/", (req, res) => {
  res.send("Air Server Start");
});

// Get hot flights
app.get("/flight", async (req, res) => {
  const result = await hotFlightCollection.find().toArray();
  res.send(result);
});

// Get all flights
app.get("/search", async (req, res) => {
  const result = await SearchFlightCollection.find().toArray();
  res.send(result);
});

// Get single flight
app.get("/search/:id", async (req, res) => {
  const result = await SearchFlightCollection.findOne({
    _id: new ObjectId(req.params.id),
  });

  res.send(result);
});

// Add flight
app.post("/search", async (req, res) => {
  const result = await SearchFlightCollection.insertOne(req.body);
  res.send(result);
});

// Delete flight
app.delete("/search/:id", async (req, res) => {
  const result = await SearchFlightCollection.deleteOne({
    _id: new ObjectId(req.params.id),
  });

  res.send(result);
});

// Update flight
app.put("/search/:id", async (req, res) => {
  try {
    const updatedFlight = { ...req.body };
    delete updatedFlight._id;

    const result = await SearchFlightCollection.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: updatedFlight }
    );

    res.send(result);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Flight update failed" });
  }
});

// Add ticket
app.post("/ticket", async (req, res) => {
  const result = await TicketCollection.insertOne(req.body);
  res.send(result);
});

// Get all tickets
app.get("/ticket", async (req, res) => {
  const result = await TicketCollection.find().toArray();
  res.send(result);
});

// Delete ticket
app.delete("/ticket/:id", async (req, res) => {
  const result = await TicketCollection.deleteOne({
    _id: new ObjectId(req.params.id),
  });

  res.send(result);
});

// Get single ticket
app.get("/ticket/:id", async (req, res) => {
  const result = await TicketCollection.findOne({
    _id: new ObjectId(req.params.id),
  });

  res.send(result);
});

// Update ticket
app.put("/ticket/:id", async (req, res) => {
  try {
    const updateToy = req.body;

    const result = await TicketCollection.updateOne(
      { _id: new ObjectId(req.params.id) },
      {
        $set: {
          phn: updateToy.phn,
          flight_class_type: updateToy.flight_class_type,
          airport_name: updateToy.airport_name,
          departure_date: updateToy.departure_date,
        },
      },
      { upsert: true }
    );

    res.send(result);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Ticket update failed" });
  }
});

// Export Express app for Vercel
module.exports = app;
