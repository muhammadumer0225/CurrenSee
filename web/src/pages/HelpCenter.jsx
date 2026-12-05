import { useState } from 'react'
import { Link } from 'react-router-dom'

const faqs = [
  {
    category: 'Account & Registration',
    questions: [
      {
        question: 'How do I create a CurrenSee account?',
        answer: 'Open the Signup page, enter your name, email and password, then verify your email address.',
      },
      {
        question: 'I forgot my password. What should I do?',
        answer: 'Go to Forgot Password, enter your registered email and follow the password reset instructions.',
      },
      {
        question: 'How can I update my profile?',
        answer: 'Open My Profile from the dashboard to view and update your account information.',
      },
    ],
  },
  {
    category: 'Currency Converter',
    questions: [
      {
        question: 'How do I convert currencies?',
        answer: 'Open Currency Converter, enter an amount, select the source and target currencies, and click Convert.',
      },
      {
        question: 'Where do exchange rates come from?',
        answer: 'CurrenSee uses exchange rate data from the Frankfurter API. Rates are reference rates and may differ from market or bank rates.',
      },
    ],
  },
  {
    category: 'Historical Rates & Alerts',
    questions: [
      {
        question: 'Can I view historical exchange rates?',
        answer: 'Yes. Open Historical Rates, select currencies and a date range to view historical rate data.',
      },
      {
        question: 'How do rate alerts work?',
        answer: 'Create an alert with a currency pair, target rate and above or below condition. CurrenSee checks alerts periodically and notifies you when the condition is met.',
      },
      {
        question: 'Where can I see my notifications?',
        answer: 'Open Notifications from your dashboard to view alerts and other notifications.',
      },
    ],
  },
  {
    category: 'Troubleshooting',
    questions: [
      {
        question: 'Why are exchange rates not loading?',
        answer: 'Check your internet connection and try again. If the issue continues, submit a support ticket.',
      },
      {
        question: 'How can I report a bug or request help?',
        answer: 'Use the Feedback page to share suggestions or report bugs, or create a Support Ticket for assistance.',
      },
    ],
  },
]

function HelpCenter() {
  const [openQuestion, setOpenQuestion] = useState(null)

  return (
    <main className="currency-page">
      <header className="currency-header">
        <div>
          <h1>CurrenSee</h1>
          <p>Help Center</p>
        </div>
        <Link to="/dashboard">Dashboard</Link>
      </header>

      <section className="converter-card help-card">
        <h2>How can we help you?</h2>
        <p className="converter-description">
          Find answers to common questions about using CurrenSee.
        </p>

        {faqs.map((section) => (
          <div className="faq-section" key={section.category}>
            <h3>{section.category}</h3>

            {section.questions.map((faq) => {
              const isOpen = openQuestion === faq.question

              return (
                <div className="faq-item" key={faq.question}>
                  <button
                    type="button"
                    className="faq-question"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenQuestion(isOpen ? null : faq.question)
                    }
                  >
                    <span>{faq.question}</span>
                    <span>{isOpen ? '−' : '+'}</span>
                  </button>

                  {isOpen && (
                    <p className="faq-answer">{faq.answer}</p>
                  )}
                </div>
              )
            })}
          </div>
        ))}

        <div className="help-contact">
          <h3>Still need help?</h3>
          <p className="converter-description">
            You can contact our support team by creating a support ticket.
          </p>
          <Link to="/support">Contact Support</Link>
        </div>
      </section>
    </main>
  )
}

export default HelpCenter