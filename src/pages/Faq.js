// Faq.js

import React from "react";
import "./Faq.css";
import PageHeader from "../components/pageHeader/pageHeader";
import Accordion from "../components/accordion/accordion";
import faqs from "../data/faqs";

const Faq = () => {

  return (
    <>
      <PageHeader title="FAQs">Don't see your question? Give us a call or text.</PageHeader>
      <main className="faq-container" id="faq">
        <Accordion content={faqs} />
      </main>
    </>
  );
};

export default Faq;
