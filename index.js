const express = require("express");
const app = express();
const cors = require("cors");
require("dotenv").config();
const port = process.env.PORT || 5000;

// midileware
app.use(cors());
app.use(express.json());

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri = `mongodb+srv://${process.env.Db_user}:${process.env.Db_pass}@cluster0.64cauca.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const hotFlightCollection = client
      .db("AirlineDb")
      .collection("flight_info");
    const TicketCollection = client.db("AirlineDb").collection("Ticket_info");

    const SearchFlightCollection = client
      .db("AirlineDb")
      .collection("flight_Shedule");

    app.get("/flight", async (req, res) => {
      const result = await hotFlightCollection.find().toArray();
      res.send(result);
    });

    app.get("/search", async (req, res) => {
      const result = await SearchFlightCollection.find().toArray();
      res.send(result);
    });

    app.get("/search/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await SearchFlightCollection.findOne(query);
      res.send(result);
    });

    app.post("/search", async (req, res) => {
      const flight = req.body;
      const result = await SearchFlightCollection.insertOne(flight);

      res.send(result);
    });

    app.delete("/search/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const deleteItem = await SearchFlightCollection.deleteOne(query);
      res.send(deleteItem);
    });

    // add ticket

    
// Update Flight

app.put("/search/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const updatedFlight = req.body;

    const query = { _id: new ObjectId(id) };

    delete updatedFlight._id;

    const updateDoc = {
      $set: updatedFlight,
    };

    const result = await SearchFlightCollection.updateOne(
      query,
      updateDoc
    );

    res.send(result);
  } catch (error) {
    console.error(error);
    res.status(500).send({
      message: "Flight update failed",
    });
  }
});



    app.post("/ticket", async (req, res) => {
      const ticket = req.body;
      const result = await TicketCollection.insertOne(ticket);
      console.log(ticket);
      res.send(result);
    });

    app.get("/ticket", async (req, res) => {
      const result = await TicketCollection.find().toArray();
      res.send(result);
    });

    app.delete("/ticket/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const deleteItem = await TicketCollection.deleteOne(query);
      res.send(deleteItem);
    });

    app.get("/ticket/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await TicketCollection.findOne(query);
      res.send(result);
    });

    // Updated toy

    app.put("/ticket/:id", async (req, res) => {
      const id = req.params.id;
      const updateToy = req.body;
      const query = { _id: new ObjectId(id) };
      const options = { upsert: true };

      const setUpdateToy = {
        $set: {
          phn: updateToy.phn,
          flight_class_type: updateToy.flight_class_type,
          airport_name: updateToy.airport_name,
          departure_date: updateToy.departure_date,
        },
      };
      const result = await TicketCollection.updateOne(
        query,
        setUpdateToy,
        options
      );
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    //await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Air Server Start");
});

app.listen(port, () => {
  console.log(`Air server port: ${port}`);
});
