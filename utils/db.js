import { MongoClient } from 'mongodb';

async function getTreesCollection() {
  const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@cluster0.alkwu.mongodb.net/btree?retryWrites=true&w=majority`;
  const client = await MongoClient.connect(uri);
  const database = await client.db('btree');
  return database.collection('trees');
}

export async function findOne(id = 1) {
  const trees = await getTreesCollection();
  const query = { id: Number(id) };
  const dbTree = await trees.findOne(query);
  return dbTree;
}

export async function findLatest() {
  const trees = await getTreesCollection();
  const [dbTree] = await trees.find().sort({ id: -1 }).limit(1).toArray();
  return dbTree;
}

export async function createTree(tree) {
  const trees = await getTreesCollection();
  const [latest] = await trees.find().sort({ id: -1 }).limit(1).toArray();
  const id = (latest?.id || 0) + 1;
  await trees.insertOne({ ...tree, id });
  return id;
}
