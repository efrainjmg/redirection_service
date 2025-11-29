import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME || "UrlShortenerTable"; // Fallback or env var

export const handler = async (event) => {
  console.log("Event:", JSON.stringify(event, null, 2));

  const { codigo } = event.pathParameters || {};

  if (!codigo) {
    return {
      statusCode: 400,
      body: JSON.stringify({ message: "Missing 'codigo' in path parameters" }),
    };
  }

  try {
    // 1. Look up the URL
    const getCommand = new GetCommand({
      TableName: TABLE_NAME,
      Key: { codigo },
    });

    const response = await docClient.send(getCommand);

    if (!response.Item) {
      return {
        statusCode: 404,
        body: JSON.stringify({ message: "URL not found" }),
      };
    }

    const originalUrl = response.Item.url_original;

    // 2. Increment visit count (Fire and forget or wait? Requirement says "Importante". Better to wait to ensure it counts)
    // Using UpdateItem for atomic increment
    const updateCommand = new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { codigo },
      UpdateExpression: "SET visits = if_not_exists(visits, :start) + :inc",
      ExpressionAttributeValues: {
        ":inc": 1,
        ":start": 0,
      },
    });

    await docClient.send(updateCommand);

    // 3. Redirect
    return {
      statusCode: 302,
      headers: {
        Location: originalUrl,
      },
      body: null,
    };
  } catch (error) {
    console.error("Error:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: "Internal Server Error" }),
    };
  }
};
