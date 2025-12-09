module.exports = (sequelize, DataTypes) => {
  return sequelize.define("Store", {
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    address: { type: DataTypes.STRING, allowNull: false }
  });
};
