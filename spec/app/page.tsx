import styles from "./page.module.css";
import AplicatieSarcini from "@/components/AplicatieSarcini";

export default function Home() {
  return (
    <div className={styles.pagina}>
      <main className={styles.container}>
        <header className={styles.antet}>
          <h1 className={styles.titluPagina}>Listă de sarcini</h1>
          <p className={styles.descrierePagina}>
            Organizează sarcinile după termen și prioritate, cu salvare locală
            în browser.
          </p>
        </header>

        <AplicatieSarcini />
      </main>
    </div>
  );
}
