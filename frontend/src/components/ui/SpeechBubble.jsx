function SpeechBubble({ message, visible }) {
  if (!visible || !message) return null;

  return (
    <div className="speech-bubble">
      {message}
    </div>
  );
}

export default SpeechBubble;