import { createTree, findLatest, findOne } from '../../utils/db';

export default async (req, res) => {
  if (req.method === 'GET') {
    const { id } = req.query;
    const tree = id ? await findOne(id) : await findLatest();
    res.status(200).json({ tree });
    return;
  }

  if (req.method === 'POST') {
    const { tree } = req.body;
    const id = await createTree(tree);
    res.status(201).json({ id });
    return;
  }

  res.status(405).json({ error: 'Método no soportado' });
};
