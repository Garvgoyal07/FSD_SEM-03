'use strict';

const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const { buildSchema } = require('graphql');

const schema = buildSchema(`
  type Query {
    hello: String!
    greeting(name: String!): String!
  }
`);

const rootValue = {
  hello: () => 'Hello World',
  greeting: ({ name }) => `Hello, ${name}!`,
};

const app = express();

app.use('/graphql', graphqlHTTP({
  schema,
  rootValue,
  graphiql: true,
}));

if (require.main === module) {
  const port = Number(process.env.PORT) || 4000;
  app.listen(port, () => {
    console.log(`GraphQL API listening at http://localhost:${port}/graphql`);
  });
}

module.exports = app;
