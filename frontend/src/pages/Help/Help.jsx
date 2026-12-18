import { useState } from 'react'
import './Help.css'

function Help() {

  const [openFAQ, setOpenFAQ] = useState(null)

  const faqs = [
    {
      question: 'How does Stratify generate business forecasts?',
      answer:
        'Stratify analyzes your business data, historical performance, and relevant patterns to generate forecasts and provide data-driven insights for better decision-making.'
    },
    {
      question: 'How can I upload my business data?',
      answer:
        'You can upload your business data during Business Setup using a supported CSV or Excel file. You can also update your business information when the relevant feature becomes available.'
    },
    {
      question: 'Why are my forecast results changing?',
      answer:
        'Forecast results may change when new or updated business data is provided. Stratify recalculates its analysis based on the latest available information.'
    },
    {
      question: 'Is my business data secure?',
      answer:
        'Stratify is designed to keep your business information secure. Your data is processed for analysis and forecasting purposes and should only be accessed through your authorized account.'
    },
    {
      question: 'What kind of business information can I analyze?',
      answer:
        'Stratify can help analyze areas such as Sales & Revenue, Profit & Expenses, Products & Inventory, and Customers.'
    },
    {
      question: 'Can Stratify recommendations replace my business decisions?',
      answer:
        'No. Stratify provides AI-powered insights, forecasts, and recommendations to support your decisions. Final business decisions should always be made using your own judgment and business knowledge.'
    }
  ]

  const handleFAQ = (index) => {
    setOpenFAQ(openFAQ === index ? null : index)
  }

  const handleContactSupport = () => {
    window.location.href = 'mailto:support@stratify.com'
  }

  return (
    <div className="help-page">

      {/* Header */}
      <div className="help-heading">

        <div className="help-badge">
          Help Center
        </div>

        <h1>
          Help & Support
        </h1>

        <p>
          Find answers to common questions or contact our
          support team whenever you need assistance.
        </p>

      </div>


      {/* FAQ Section */}
      <section className="faq-section">

        <div className="section-title">

          <div className="section-icon">
            ?
          </div>

          <div>
            <h2>
              Frequently Asked Questions
            </h2>

            <p>
              Quick answers to common questions about Stratify.
            </p>
          </div>

        </div>


        <div className="faq-list">

          {faqs.map((faq, index) => (

            <div
              className={`faq-item ${
                openFAQ === index ? 'faq-open' : ''
              }`}
              key={index}
            >

              <button
                type="button"
                className="faq-question"
                onClick={() => handleFAQ(index)}
              >

                <span>
                  {faq.question}
                </span>

                <span className="faq-toggle">
                  {openFAQ === index ? '−' : '+'}
                </span>

              </button>


              {openFAQ === index && (

                <div className="faq-answer">

                  <p>
                    {faq.answer}
                  </p>

                </div>

              )}

            </div>

          ))}

        </div>

      </section>


      {/* Support Cards */}
      <section className="support-grid">

        {/* Contact Support */}
        <div className="support-card">

          <div className="support-icon">
            ✉
          </div>

          <div className="support-content">

            <h3>
              Contact Support
            </h3>

            <p>
              Need additional assistance? Our support team
              is here to help with your questions or issues.
            </p>

            <div className="support-email">
              support@stratify.com
            </div>

            <button
              type="button"
              className="support-btn"
              onClick={handleContactSupport}
            >
              Contact Support
            </button>

          </div>

        </div>


        {/* AI Advisor */}
        <div className="support-card ai-card">

          <div className="support-icon ai-icon">
            ✦
          </div>

          <div className="support-content">

            <div className="coming-soon">
              Coming Soon
            </div>

            <h3>
              AI Advisor
            </h3>

            <p>
              Get instant assistance from Stratify's AI
              Advisor for questions about your dashboard,
              forecasts, and business insights.
            </p>

            <button
              type="button"
              className="support-btn ai-btn"
              disabled
            >
              AI Advisor Coming Soon
            </button>

          </div>

        </div>

      </section>


      {/* Bottom Help Message */}
      <div className="help-footer">

        <div className="help-footer-icon">
          ✓
        </div>

        <div>
          <strong>
            Still need help?
          </strong>

          <p>
            If you cannot find the answer you're looking for,
            contact our support team and we'll be happy to assist you.
          </p>
        </div>

      </div>

    </div>
  )
}

export default Help
