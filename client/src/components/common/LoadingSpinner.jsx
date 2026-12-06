
const LoadingSpinner = ({ message = 'Loading...' }) => {
  return (
    <div className="loading-spinner" role="status">
      <div className="spinner"></div>
      <p>{message}</p>
    </div>
  );
};

export default LoadingSpinner;
