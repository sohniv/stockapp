// imports
var http = require('http');
var url = require('url');
var mongo = require('mongodb');
var MongoClient = mongo.MongoClient;

var connectionString = "mongodb+srv://sverma:AQGhs5NsAx5mGKRa@cluster0.4njifv7.mongodb.net/Stock";
var port = process.env.PORT || 3000; 

http.createServer(async function (req, res) {
    res.writeHead(200, {'Content-Type': 'text/html'});
    
    var urlObj = url.parse(req.url, true);
    var path = urlObj.pathname;

    if (path == "/") {
        // home page
        res.write("<h2>Stock Search</h2>");
        res.write("<form action='/process' method='GET'>");
        res.write("Search: <input type='text' name='user_input'><br><br>");
        res.write("<input type='radio' name='type' value='ticker' checked> Ticker Symbol ");
        res.write("<input type='radio' name='type' value='company'> Company Name<br><br>");
        res.write("<input type='submit' value='Process'>");
        res.write("</form>");
        res.end();

    } else if (path == "/process") {
        // get form data
        var userInput = urlObj.query.user_input;
        var searchType = urlObj.query.type;

        var client = new MongoClient(connectionString);

        try {
            await client.connect();
            var collection = client.db("Stock").collection("PublicCompanies");

            var query = {};
            if (searchType == "ticker") {
                query = { ticker: userInput.toUpperCase() };
            } else {
                query = { name: { $regex: userInput, $options: 'i' } };
            }

            var results = await collection.find(query).toArray();

            console.log("Search Results for " + userInput + ":");
            console.log(results);

            res.write("<h2>Results for: " + userInput + "</h2>");
            if (results.length == 0) {
                res.write("<p>No results found.</p>");
            } else {
                results.forEach(function(item) {
                    res.write("<p>");
                    res.write("Company: " + item.name + "<br>");
                    res.write("Ticker: " + item.ticker + "<br>");
                    res.write("Price: $" + item.price);
                    res.write("</p><hr>");
                });
            }
            res.write("<a href='/'>Go Back to Search</a>");

        } catch (err) {
            console.log("Error: " + err);
            res.write("Database Error");
        } finally {
            await client.close();
            res.end();
        }
    }
}).listen(port);

console.log("Server is running on port " + port);
