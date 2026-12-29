'use strict';

const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const { buildSchema, GraphQLError } = require('graphql');

const port = Number(process.env.PORT) || 8083;

const schema = buildSchema(`
  enum SeatClass {
    SLEEPER
    AC_3
    AC_2
  }

  input BookingInput {
    trainId: ID!
    passengerId: ID!
    seatClass: SeatClass!
  }

  type Train {
    id: ID!
    trainNumber: String!
    name: String!
    source: String!
    destination: String!
    availableSeats: Int!
  }

  type Passenger {
    id: ID!
    name: String!
    age: Int!
    bookings: [Booking!]!
  }

  type Booking {
    pnr: String!
    train: Train!
    passenger: Passenger!
    seatClass: SeatClass!
    status: String!
  }

  type Query {
    searchTrains(source: String!, destination: String!): [Train!]!
    bookingByPNR(pnr: String!): Booking
  }

  type Mutation {
    bookTicket(input: BookingInput!): Booking
    cancelTicket(pnr: String!): Booking
  }
`);

const trains = [
  {
    id: 'T101',
    trainNumber: '12627',
    name: 'Karnataka Express',
    source: 'Bengaluru',
    destination: 'New Delhi',
    availableSeats: 2,
  },
  {
    id: 'T102',
    trainNumber: '12007',
    name: 'Shatabdi Express',
    source: 'Bengaluru',
    destination: 'Chennai',
    availableSeats: 1,
  },
  {
    id: 'T103',
    trainNumber: '12628',
    name: 'Karnataka Express',
    source: 'New Delhi',
    destination: 'Bengaluru',
    availableSeats: 0,
  },
];

const passengers = [
  { id: 'P101', name: 'Asha Rao', age: 28 },
  { id: 'P102', name: 'Ravi Kumar', age: 35 },
  { id: 'P103', name: 'Maya Singh', age: 24 },
];

const bookings = [
  {
    pnr: 'PNR2001',
    trainId: 'T101',
    passengerId: 'P101',
    seatClass: 'AC_3',
    status: 'CONFIRMED',
  },
  {
    pnr: 'PNR2002',
    trainId: 'T102',
    passengerId: 'P102',
    seatClass: 'SLEEPER',
    status: 'CONFIRMED',
  },
];
let nextPnrNumber = 3001;

function passengerRecord(passenger) {
  return {
    ...passenger,
    bookings: () => bookings
      .filter((booking) => booking.passengerId === passenger.id)
      .map(bookingRecord),
  };
}

function bookingRecord(booking) {
  const train = trains.find((item) => item.id === booking.trainId);
  const passenger = passengers.find((item) => item.id === booking.passengerId);

  return {
    ...booking,
    train,
    passenger: () => passengerRecord(passenger),
  };
}

function makePNR() {
  let pnr;
  do {
    pnr = `PNR${nextPnrNumber++}`;
  } while (bookings.some((booking) => booking.pnr === pnr));
  return pnr;
}

const rootValue = {
  searchTrains: ({ source, destination }) => trains.filter(
    (train) => train.source.toLowerCase() === source.toLowerCase()
      && train.destination.toLowerCase() === destination.toLowerCase(),
  ),
  bookingByPNR: ({ pnr }) => {
    const booking = bookings.find((item) => item.pnr === pnr);
    if (!booking) {
      throw new GraphQLError(`Booking with PNR '${pnr}' was not found.`);
    }
    return bookingRecord(booking);
  },
  bookTicket: ({ input }) => {
    const train = trains.find((item) => item.id === input.trainId);
    if (!train) {
      throw new GraphQLError(`Train with ID '${input.trainId}' was not found.`);
    }

    const passenger = passengers.find((item) => item.id === input.passengerId);
    if (!passenger) {
      throw new GraphQLError(`Passenger with ID '${input.passengerId}' was not found.`);
    }

    if (train.availableSeats <= 0) {
      throw new GraphQLError(`Train '${train.name}' (${train.id}) is sold out.`);
    }

    train.availableSeats -= 1;
    const booking = {
      pnr: makePNR(),
      trainId: train.id,
      passengerId: passenger.id,
      seatClass: input.seatClass,
      status: 'CONFIRMED',
    };
    bookings.push(booking);
    return bookingRecord(booking);
  },
  cancelTicket: ({ pnr }) => {
    const booking = bookings.find((item) => item.pnr === pnr);
    if (!booking) {
      throw new GraphQLError(`Booking with PNR '${pnr}' was not found.`);
    }
    if (booking.status === 'CANCELLED') {
      throw new GraphQLError(`Booking with PNR '${pnr}' is already cancelled.`);
    }

    booking.status = 'CANCELLED';
    const train = trains.find((item) => item.id === booking.trainId);
    train.availableSeats += 1;
    return bookingRecord(booking);
  },
};

const app = express();

app.get('/', (request, response) => {
  response.json({
    message: 'Railway Ticket Booking GraphQL API',
    graphql: `http://localhost:${port}/graphql`,
    graphiql: true,
  });
});

app.use('/graphql', graphqlHTTP({
  schema,
  rootValue,
  graphiql: true,
}));

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Assignment 4 GraphQL API listening at http://localhost:${port}/graphql (port ${port})`);
  });
}

module.exports = app;
