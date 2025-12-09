// models/User.js (Updated with full validation and role enum)
module.exports = (sequelize, DataTypes) => {
    const User = sequelize.define("User", {
        name: { 
            type: DataTypes.STRING(60), 
            allowNull: false,
            validate: {
                len: {
                    args: [20, 60],
                    msg: "Name must be between 20 and 60 characters."
                }
            }
        },
        email: { 
            type: DataTypes.STRING, 
            unique: true, 
            allowNull: false,
            validate: {
                isEmail: { msg: "Must be a valid email address." }
            }
        },
        password: { 
            type: DataTypes.STRING, 
            allowNull: false 
        },
        address: { 
            type: DataTypes.STRING(400), 
            allowNull: false,
            validate: {
                len: {
                    args: [0, 400], // Assuming 0 is minimum
                    msg: "Address cannot exceed 400 characters."
                }
            }
        },
        role: { 
            type: DataTypes.ENUM('ADMIN', 'NORMAL', 'STORE_OWNER'),
            defaultValue: "NORMAL", // Changed from "user" to "NORMAL"
            allowNull: false
        }
    });

    return User;
};