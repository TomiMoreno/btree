import Head from 'next/head';
import styles from '../styles/Arbol.module.css';
import Arbol from '../components/Arbol';
import Tabla from '../components/Tabla';
import Editor from '../components/Editor';
import { AppContextProvider } from '../store/arbolContext';
import { findLatest } from '../utils/db';

export default function Home({ stringifiedTree }) {
  const arbolInicial = stringifiedTree ? JSON.parse(stringifiedTree) : undefined;
  return (
    <AppContextProvider arbolInicial={arbolInicial}>
      <div className={styles.container}>
        <Head>
          <title>Árbol binario</title>
        </Head>
        <Arbol />
        <Editor />
        <Tabla />
      </div>
    </AppContextProvider>
  );
}
export async function getServerSideProps() {
  const tree = await findLatest();
  const stringifiedTree = tree ? JSON.stringify(tree) : tree;
  return {
    props: { stringifiedTree },
  };
}
