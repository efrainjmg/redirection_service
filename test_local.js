import { handler } from "./index.js";

const event = {
    pathParameters: {
        codigo: "test1234",
    },
};

console.log("Running test with event:", event);

try {
    // We expect this to fail on DynamoDB connection if credentials aren't set up, 
    // or succeed if they are. But mainly we want to see if it runs without syntax errors.
    handler(event).then((response) => {
        console.log("Response:", response);
    }).catch((err) => {
        console.error("Handler execution failed (expected if no DB creds):", err.message);
    });
} catch (error) {
    console.error("Import/Syntax Error:", error);
}
