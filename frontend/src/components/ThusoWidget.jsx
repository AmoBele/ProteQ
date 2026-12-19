import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

function buildBotReply(query) {
  const l = query.toLowerCase();
  if (/report|crime|incident|steal|rob|assault/.test(l)) {
    return {
      text: 'You can submit a report anonymously — your name and phone number are optional.',
      link: { to: '/report-crime', label: 'Report Crime' }
    };
  }
  if (/track|status|case|follow|progress/.test(l)) {
    return {
      text: 'Enter your tracking ID (e.g. CRS-2026-...) on our tracking page to see live updates.',
      link: { to: '/track-report', label: 'Track Report' }
    };
  }
  if (/map|heat|area|danger|safe|zone/.test(l)) {
    return {
      text: 'View the live safety heatmap showing caution and danger clusters around Venda.',
      link: { to: '/heatmap', label: 'Heat Map' }
    };
  }
  if (/contact|call|phone|help|number/.test(l)) {
    return {
      text: 'Call 10111 for emergencies or reach out through our Contact page.',
      link: { to: '/contact', label: 'Contact Page' }
    };
  }
  if (/hello|hi|hey|aaa|hallo|dumela/.test(l)) {
    return {
      text: 'Aaa! How can I help you today? Ask about reporting crime, tracking a case, or viewing the safety map.'
    };
  }
  if (/thank|dankie|ndo livhuwa/.test(l)) {
    return { text: 'You are welcome! Stay safe out there, and come back any time you need help.' };
  }
  if (/who|thuso|about you/.test(l)) {
    return {
      text: 'I am Thuso, your virtual community safety assistant for ProteQ. I help you navigate reporting, tracking, and safety maps.'
    };
  }
  if (/emergency|urgent|danger/.test(l)) {
    return {
      text: 'If you are in immediate danger, call 10111 (SAPS) or 112 right now! You can also submit a report online:',
      link: { to: '/report-crime', label: 'Report Crime' }
    };
  }
  if (/anonymous|private|identity|secret/.test(l)) {
    return {
      text: 'Yes! Your name and phone number are optional — only your email is used to send your tracking ID and status updates.'
    };
  }
  return {
    text: "I can help with: reporting crime ('report'), tracking a case ('track'), viewing the safety map ('map'), or contacting us ('contact')."
  };
}

export default function ThusoWidget() {
  const [open, setOpen] = useState(true);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const boxRef = useRef(null);

  useEffect(() => {
    if (boxRef.current) {
      boxRef.current.scrollTop = boxRef.current.scrollHeight;
    }
  }, [messages]);

  function handleSend() {
    const trimmed = input.trim();
    if (!trimmed) return;
    setMessages((prev) => [...prev, { who: 'user', text: trimmed }]);
    setInput('');
    setTimeout(() => {
      const reply = buildBotReply(trimmed);
      setMessages((prev) => [...prev, { who: 'bot', ...reply }]);
    }, 350);
  }

  return (
    <>
      {open && (
        <div className="thuso-widget show" id="thuso-widget">
          <div className="thuso-panel" style={{ position: 'relative' }}>
            <button type="button" className="thuso-x" onClick={() => setOpen(false)} title="Close">
              &times;
            </button>
            <div className="thuso-greeting-box">
              <p>
                <strong style={{ color: '#1d4ed8' }}>Hi! Aaa!</strong> I am <strong>Thuso</strong>, your community safety assistant. How can I help you?
              </p>
            </div>
            <div className="thuso-msgs" ref={boxRef}>
              {messages.map((m, idx) => (
                <div key={idx} className={`msg ${m.who}`}>
                  {m.text}{' '}
                  {m.link && (
                    <Link to={m.link.to} style={{ color: '#1d4ed8', fontWeight: 600 }}>
                      {m.link.label}
                    </Link>
                  )}
                </div>
              ))}
            </div>
            <div className="thuso-inp">
              <input
                type="text"
                placeholder="Type a message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSend();
                }}
              />
              <button type="button" onClick={handleSend} aria-label="Send">
                &#10148;
              </button>
            </div>
          </div>
          <div className="thuso-figure">
            <img src="/assets/img/agent/venda_lady.png" alt="Thuso - Safety Assistant" />
          </div>
        </div>
      )}

      {!open && (
        <button
          type="button"
          className="thuso-mob"
          style={{ display: 'block' }}
          onClick={() => setOpen(true)}
          aria-label="Open Thuso Assistant"
        >
          <img src="/assets/img/agent/venda_lady.png" alt="Thuso" />
        </button>
      )}
    </>
  );
}
