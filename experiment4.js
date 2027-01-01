const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const { buildSchema } = require('graphql');

const app = express();

// Define schema
const schema = buildSchema(`
    type Query {
        hello: String
        student: String
    }
`);

// Define resolver functions
const root = {
    hello: () => {
        return "Hello GraphQL";
    },

    student: () => {
        return "Welcome Student";
    }
};

// GraphQL endpoint
app.use('/graphql', graphqlHTTP({
    schema: schema,
    rootValue: root,
    graphiql: true
}));

app.listen(3000, () => {
    console.log("GraphQL server running on port 3000");
});