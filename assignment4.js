
const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const { buildSchema } = require('graphql');

const app = express();

// Sample data
let trains = [
    {
        id: '1',
        trainNumber: '12001',
        name: 'Shatabdi Express',
        source: 'Delhi',
        destination: 'Lucknow',
        availableSeats: 5
    },
    {
        id: '2',
        trainNumber: '12002',
        name: 'Rajdhani Express',
        source: 'Delhi',
        destination: 'Mumbai',
        availableSeats: 3
    }
];

let passengers = [];
let bookings = [];

// GraphQL Schema
const schema = buildSchema(`
    enum SeatClass {
        SLEEPER
        AC_3
        AC_2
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
        bookings: [Booking]
    }

    type Booking {
        pnr: ID!
        train: Train!
        passenger: Passenger!
        seatClass: SeatClass!
        status: String!
    }

    input BookingInput {
        trainId: ID!
        passengerName: String!
        age: Int!
        seatClass: SeatClass!
    }

    type Query {
        searchTrains(source: String!, destination: String!): [Train]
        bookingByPNR(pnr: ID!): Booking
    }

    type Mutation {
        bookTicket(input: BookingInput!): Booking
        cancelTicket(pnr: ID!): Booking
    }
`);

// Resolvers
const root = {

    searchTrains: ({ source, destination }) => {
        return trains.filter(train =>
            train.source.toLowerCase() === source.toLowerCase() &&
            train.destination.toLowerCase() === destination.toLowerCase()
        );
    },

    bookingByPNR: ({ pnr }) => {
        return bookings.find(b => b.pnr === pnr);
    },

    bookTicket: ({ input }) => {

        const train = trains.find(t => t.id === input.trainId);

        if (!train) {
            throw new Error('Train not found');
        }

        if (train.availableSeats <= 0) {
            throw new Error('No seats available');
        }

        if (input.age <= 0) {
            throw new Error('Invalid passenger age');
        }

        train.availableSeats--;

        let passenger = {
            id: String(passengers.length + 1),
            name: input.passengerName,
            age: input.age
        };

        passengers.push(passenger);

        const booking = {
            pnr: String(Date.now()),
            train: train,
            passenger: passenger,
            seatClass: input.seatClass,
            status: 'Confirmed'
        };

        bookings.push(booking);

        return booking;
    },

    cancelTicket: ({ pnr }) => {

        const booking = bookings.find(b => b.pnr === pnr);

        if (!booking) {
            throw new Error('Booking not found');
        }

        if (booking.status === 'Cancelled') {
            throw new Error('Ticket already cancelled');
        }

        booking.status = 'Cancelled';
        booking.train.availableSeats++;

        return booking;
    }
};

// Nested resolvers
const resolvers = {
    ...root,

    bookingByPNR: ({ pnr }) => {
        return bookings.find(b => b.pnr === pnr);
    }
};

app.use('/graphql', graphqlHTTP({
    schema: schema,
    rootValue: resolvers,
    graphiql: true
}));

app.listen(4000, () => {
    console.log('GraphQL server running at http://localhost:4000/graphql');
});
