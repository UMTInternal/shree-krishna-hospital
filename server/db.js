import { MongoClient } from 'mongodb'
import process from 'node:process'

let client
let connection

export async function connectToDatabase() {
  if (!connection) {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017'
    const databaseName =
      process.env.MONGODB_DATABASE || 'shree_krishna_hospital'
    client = new MongoClient(uri)

    connection = client.connect().then(async () => {
      const database = client.db(databaseName)
      await database.command({ ping: 1 })

      const enquiries = database.collection('enquiries')
      await enquiries.createIndex({ createdAt: -1 })
      await enquiries.createIndex({ status: 1, createdAt: -1 })

      return database
    }).catch((error) => {
      connection = undefined
      client = undefined
      throw error
    })
  }

  const database = await connection
  return { client, database }
}
