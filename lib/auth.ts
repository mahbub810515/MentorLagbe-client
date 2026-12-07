import { betterAuth, input } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

const client = new MongoClient(process.env.MONGODB_URI as string)
const db = client.db("mentorlagbe")

export const auth = betterAuth({
  user: {
    additionalFields: {
      role: {
        type: ["student", "tutor"],
        required: true,
        defaultValue: "student",
        input: true,
      },
      plan: {
        type: ["free", "pro"],
        required: true,
        defaultValue: "free",
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
  //...other options
  emailAndPassword: {
    enabled: true,
  },

  database: mongodbAdapter(db, {
    client,
  }),
})
