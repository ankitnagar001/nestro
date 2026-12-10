"use client"
import Link from "next/link";
import React, { useState } from "react";
import { FaPlus, FaMinus } from "react-icons/fa";

function FAQ() {

  const [active, setActive] = useState(null);


  const faqs = [
    {
      question: "What type of furniture does Nestro offer?",
      answer:
        "Nestro offers a wide range of premium furniture including sofas, dining tables, bedroom furniture, storage solutions, chairs and modern home decor pieces."
    },
    {
      question: "Are Nestro products made with quality materials?",
      answer:
        "Yes, every product is crafted using carefully selected materials to ensure durability, comfort and long-lasting beauty."
    },
    {
      question: "How long does delivery take?",
      answer:
        "Delivery time depends on your location and product availability. Most orders are delivered within the estimated delivery timeline provided at checkout."
    },
    {
      question: "Can I customize my furniture?",
      answer:
        "Yes, selected furniture pieces can be customized according to your preferred size, color and design requirements."
    },
    {
      question: "Do you provide warranty on furniture?",
      answer:
        "Yes, Nestro provides warranty support on eligible products. Warranty details may vary depending on the furniture category."
    },
    {
      question: "How can I maintain my furniture?",
      answer:
        "Regular cleaning with a soft cloth and avoiding excessive moisture helps maintain the beauty and durability of your furniture."
    }
  ];


  return (

    <div className="bg-[#F8F5F0] min-h-screen pb-16">


      {/* HERO */}

      <section className="py-20 text-center px-5">

        <p className="uppercase tracking-[3px] text-sm text-[#8b5e3c] mb-3">
          FAQ
        </p>


        <h1 className="text-3xl md:text-4xl font-bold text-gray-800">
          Frequently Asked Questions
        </h1>


        <p className="text-gray-600 max-w-2xl mx-auto mt-4 text-sm md:text-base leading-6">
          Find answers to common questions about our furniture,
          delivery, customization and services.
        </p>

      </section>




      {/* FAQ SECTION */}

      <section className="max-w-4xl mx-auto px-5">


        <div className="space-y-4">


          {faqs.map((item, index) => (


            <div
              key={index}
              className="bg-white rounded-xl shadow-sm overflow-hidden"
            >


              <button

                onClick={() => setActive(active === index ? null : index)}

                className="w-full flex justify-between items-center text-left px-5 py-5"

              >

                <h3 className="font-semibold text-gray-800 text-sm md:text-base">
                  {item.question}
                </h3>


                <div className="text-[#8b5e3c]">

                  {
                    active === index
                      ?
                      <FaMinus size={14} />
                      :
                      <FaPlus size={14} />
                  }

                </div>


              </button>



              <div
                className={`px-5 overflow-hidden transition-all duration-300 ${active === index
                    ? "max-h-40 pb-5"
                    : "max-h-0"
                  }`}
              >

                <p className="text-sm text-gray-600 leading-6">
                  {item.answer}
                </p>


              </div>



            </div>


          ))}


        </div>


      </section>




      {/* CONTACT BOX */}


      <section className="max-w-4xl mx-auto px-5 mt-16">


        <div className="bg-[#8b5e3c] rounded-2xl text-white text-center p-8">


          <h2 className="text-2xl font-bold mb-3">
            Still Have Questions?
          </h2>


          <p className="text-sm text-gray-100 mb-5">
            Our team is always ready to help you choose the perfect furniture
            for your home.
          </p>


          <Link href="/contact" className="inline-block bg-white text-[#8b5e3c] px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#F0EBE3] transition">
            Contact Us
          </Link>


        </div>


      </section>


    </div>

  );
}


export default FAQ;