
const ErrorMessage = ({ message = 'Something went wrong. Please try again.' }) => {
  return (
    <div className="error-message" role="alert">
      <p>{message}</p>
    </div>
  );
};

export default ErrorMessage;
