const GoalCard = ({ title, progress }) => {
  return (
    <div className="mb-4 p-4 border rounded-lg hover:shadow-md transition">

      <div className="flex justify-between">
        <p className="font-medium">{title}</p>
        <span className="text-sm text-gray-500">{progress}%</span>
      </div>

      <div className="w-full bg-gray-200 h-2 rounded mt-2">
        <div
          className="bg-primary h-2 rounded"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

    </div>
  );
};

export default GoalCard;