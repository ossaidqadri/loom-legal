import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

interface FAQAccordionProps {
  questions: FAQItem[];
}

export default function FAQAccordion({ questions }: FAQAccordionProps) {
  return (
    <Accordion type="single" collapsible className="w-full">
      {questions.map((faq) => (
        <AccordionItem value={faq.id} key={faq.id}>
          <AccordionTrigger className="text-left text-base sm:text-lg">
            {faq.question}
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground">
            {faq.answer}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
