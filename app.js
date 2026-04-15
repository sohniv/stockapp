// imports
var fs = require('fs');
var readline = require('readline');
var mongo = require('mongodb');
var MongoClient = mongo.MongoClient;

var connectionString = "mongodb+srv://sverma:AQGhs5NsAx5mGKRa@cluster0.4njifv7.mongodb.net/Stock";
// create client
var client = new MongoClient(connectionString);

async function loadData() {
    try {
        await client.connect(); // wait for connect
        var collection = client.db("Stock").collection("PublicCompanies");

        var rl = readline.createInterface({ // read each line
            input: fs.createReadStream('companies-1.csv') // read from file
        });

        var firstLine = true;
        for await (const line of rl) {
            if (firstLine) { // skip first line 
                firstLine = false; 
                continue; 
            } 
            var parts = line.split(',');
            var doc = { name: parts[0], ticker: parts[1], price: parseFloat(parts[2]) }; // create document
            console.log(doc); // show doc on console
            await collection.insertOne(doc); // insert doc in db
        };

    } catch(err) {
        console.log("Error: " + err);
    } finally {
        client.close();
    }
}

loadData();