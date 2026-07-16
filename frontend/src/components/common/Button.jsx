import './Button.css';

const Button = ({
  children,
  onClick,
  type = 'button',
  disabled = false,
  bgColor = '#4f46e5', // Modern Indigo default
  textColor = '#ffffff',
  className = '',
  style = {},
  ...props
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`custom-btn ${className}`}
      style={{
        backgroundColor: bgColor,
        borderColor: bgColor,
        color: textColor,
        ...style,
      }}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
