
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();


app.get("/test", (req, res) => {
  res.send("Vercel Express Routing Working!");
});

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const uri = `mongodb+srv://${encodeURIComponent(
  process.env.Db_user
)}:${encodeURIComponent(
  process.env.Db_pass
)}@cluster0.64cauca.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// Reusable MongoDB connection
let dbPromise;

const connectDB = async () => {
  if (!dbPromise) {
    dbPromise = client.connect().catch((error) => {
      dbPromise = null;
      throw error;
    });
  }

  await dbPromise;
};

// Database connection middleware
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("MongoDB connection error:", error);

    res.status(500).send({
      message: "Database connection failed",
    });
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
  try {
    const result = await hotFlightCollection.find().toArray();
    res.send(result);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Failed to fetch flights" });
  }
});

// Get all flights
app.get("/search", async (req, res) => {
  try {
    const result = await SearchFlightCollection.find().toArray();
    res.send(result);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Failed to fetch flights" });
  }
});

// Get single flight
app.get("/search/:id", async (req, res) => {
  try {
    const result = await SearchFlightCollection.findOne({
      _id: new ObjectId(req.params.id),
    });

    res.send(result);
  } catch (error) {
    console.error(error);
    res.status(400).send({ message: "Invalid flight ID" });
  }
});

// Add flight
app.post("/search", async (req, res) => {
  try {
    const result = await SearchFlightCollection.insertOne(req.body);
    res.send(result);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Failed to add flight" });
  }
});

// Delete flight
app.delete("/search/:id", async (req, res) => {
  try {
    const result = await SearchFlightCollection.deleteOne({
      _id: new ObjectId(req.params.id),
    });

    res.send(result);
  } catch (error) {
    console.error(error);
    res.status(400).send({ message: "Failed to delete flight" });
  }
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
    res.status(400).send({
      message: "Flight update failed",
    });
  }
});

// Add ticket
app.post("/ticket", async (req, res) => {
  try {
    const result = await TicketCollection.insertOne(req.body);
    res.send(result);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Failed to add ticket" });
  }
});

// Get all tickets
app.get("/ticket", async (req, res) => {
  try {
    const result = await TicketCollection.find().toArray();
    res.send(result);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Failed to fetch tickets" });
  }
});

// Delete ticket
app.delete("/ticket/:id", async (req, res) => {
  try {
    const result = await TicketCollection.deleteOne({
      _id: new ObjectId(req.params.id),
    });

    res.send(result);
  } catch (error) {
    console.error(error);
    res.status(400).send({ message: "Failed to delete ticket" });
  }
});

// Get single ticket
app.get("/ticket/:id", async (req, res) => {
  try {
    const result = await TicketCollection.findOne({
      _id: new ObjectId(req.params.id),
    });

    res.send(result);
  } catch (error) {
    console.error(error);
    res.status(400).send({ message: "Invalid ticket ID" });
  }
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
    res.status(400).send({ message: "Ticket update failed" });
  }
});

// Export Express app for Vercel
module.exports = app;

// Local development only
if (require.main === module) {
  const port = process.env.PORT || 5000;

  app.listen(port, () => {
    console.log(`Air server running on port ${port}`);
  });
}
