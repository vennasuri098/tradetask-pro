const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const config = require('../config/config');

let isMongo = false;
const JSON_DB_DIR = path.join(__dirname, '..', 'data');
const JSON_DB_FILE = path.join(JSON_DB_DIR, 'db.json');

// Mongoose Schemas definitions
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
  mobile: { type: String, default: '' },
  profilePicture: { type: String, default: '' },
  rewards: { type: Number, default: 0 },
  totalAssigned: { type: Number, default: 0 },
  tasksCompleted: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'suspended'], default: 'active' },
  createdAt: { type: Date, default: Date.now }
});

const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
  rewardPoints: { type: Number, required: true },
  dueDate: { type: Date, required: true },
  estTime: { type: String, default: '' },
  steps: [{ type: String }],
  links: {
    website: String,
    tradingPlatform: String,
    googleForm: String,
    youtubeTutorial: String,
    pdfLink: String,
    docLink: String
  },
  status: { type: String, enum: ['open', 'closed'], default: 'open' },
  postedDate: { type: Date, default: Date.now }
});

const SubmissionSchema = new mongoose.Schema({
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
  taskTitle: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String, required: true },
  userEmail: { type: String, required: true },
  proofFile: { type: String, default: '' },
  proofLink: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  submittedAt: { type: Date, default: Date.now },
  reviewedAt: { type: Date },
  feedback: { type: String, default: '' },
  rewardPoints: { type: Number, default: 0 }
});

const NotificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  type: { type: String, default: 'info' }, // 'info', 'success', 'warning', 'danger'
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const OtpSchema = new mongoose.Schema({
  email: { type: String, required: true },
  otp: { type: String, required: true },
  expiresAt: { type: Date, required: true },
  verified: { type: Boolean, default: false },
  purpose: { type: String, enum: ['register', 'reset'], default: 'register' }
});

let MongoUser, MongoTask, MongoSubmission, MongoNotification, MongoOtp;

// Helper to generate IDs for JSON mode
const generateId = () => Math.random().toString(36).substring(2, 11) + Date.now().toString(36);

// Local JSON DB State
let localDb = {
  users: [],
  tasks: [],
  submissions: [],
  notifications: [],
  otps: []
};

// Load or initialize JSON DB
const loadJsonDb = () => {
  try {
    if (!fs.existsSync(JSON_DB_DIR)) {
      fs.mkdirSync(JSON_DB_DIR, { recursive: true });
    }
    if (fs.existsSync(JSON_DB_FILE)) {
      const data = fs.readFileSync(JSON_DB_FILE, 'utf-8');
      localDb = JSON.parse(data);
      // Ensure all collections exist
      localDb.users = localDb.users || [];
      localDb.tasks = localDb.tasks || [];
      localDb.submissions = localDb.submissions || [];
      localDb.notifications = localDb.notifications || [];
      localDb.otps = localDb.otps || [];
    } else {
      saveJsonDb();
    }
  } catch (err) {
    console.error('Error loading JSON DB:', err);
  }
};

const saveJsonDb = () => {
  try {
    if (!fs.existsSync(JSON_DB_DIR)) {
      fs.mkdirSync(JSON_DB_DIR, { recursive: true });
    }
    fs.writeFileSync(JSON_DB_FILE, JSON.stringify(localDb, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving JSON DB:', err);
  }
};

// Match filter utility
const matchesFilter = (item, filter) => {
  if (!filter) return true;
  return Object.keys(filter).every(key => {
    if (filter[key] && typeof filter[key] === 'object' && !Array.isArray(filter[key])) {
      // Handle simple $or, $and or range operators if needed
      // For this app, simple match or regex is enough
      return true;
    }
    // Handle string or date comparison
    if (item[key] instanceof Date || (typeof item[key] === 'string' && !isNaN(Date.parse(item[key])) && key.endsWith('At'))) {
      return new Date(item[key]).getTime() === new Date(filter[key]).getTime();
    }
    // Handle standard matching
    return String(item[key]) === String(filter[key]);
  });
};

// DB Connection Initialization
const connectDB = async () => {
  const uri = config.MONGODB_URI;
  if (!uri) {
    console.log('No MONGODB_URI found in env. Falling back to JSON database.');
    loadJsonDb();
    return false;
  }

  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000
    });
    isMongo = true;
    console.log('MongoDB Connected Successfully!');
    
    // Register Models
    MongoUser = mongoose.model('User', UserSchema);
    MongoTask = mongoose.model('Task', TaskSchema);
    MongoSubmission = mongoose.model('Submission', SubmissionSchema);
    MongoNotification = mongoose.model('Notification', NotificationSchema);
    MongoOtp = mongoose.model('Otp', OtpSchema);
    
    return true;
  } catch (err) {
    console.error('MongoDB connection failed. Falling back to JSON database.', err.message);
    loadJsonDb();
    isMongo = false;
    return false;
  }
};

// Collection API Wrapper creator
const createCollectionWrapper = (collectionName, mongoModelGetter) => {
  return {
    find: async (filter = {}, options = {}) => {
      if (isMongo) {
        let query = mongoModelGetter().find(filter);
        if (options.sort) query = query.sort(options.sort);
        if (options.limit) query = query.limit(options.limit);
        return await query.exec();
      } else {
        let results = localDb[collectionName].filter(item => matchesFilter(item, filter));
        if (options.sort) {
          const sortKey = Object.keys(options.sort)[0];
          const sortOrder = options.sort[sortKey];
          results.sort((a, b) => {
            const valA = a[sortKey];
            const valB = b[sortKey];
            if (valA < valB) return sortOrder === -1 ? 1 : -1;
            if (valA > valB) return sortOrder === -1 ? -1 : 1;
            return 0;
          });
        }
        if (options.limit) {
          results = results.slice(0, options.limit);
        }
        return results;
      }
    },
    findOne: async (filter = {}) => {
      if (isMongo) {
        return await mongoModelGetter().findOne(filter).exec();
      } else {
        return localDb[collectionName].find(item => matchesFilter(item, filter)) || null;
      }
    },
    findById: async (id) => {
      if (isMongo) {
        if (!mongoose.Types.ObjectId.isValid(id)) return null;
        return await mongoModelGetter().findById(id).exec();
      } else {
        return localDb[collectionName].find(item => String(item._id) === String(id)) || null;
      }
    },
    create: async (data) => {
      if (isMongo) {
        return await mongoModelGetter().create(data);
      } else {
        const newItem = {
          _id: generateId(),
          ...data,
          createdAt: data.createdAt || new Date(),
          postedDate: data.postedDate || new Date(),
          submittedAt: data.submittedAt || new Date()
        };
        localDb[collectionName].push(newItem);
        saveJsonDb();
        return newItem;
      }
    },
    findByIdAndUpdate: async (id, updateData, options = { new: true }) => {
      if (isMongo) {
        if (!mongoose.Types.ObjectId.isValid(id)) return null;
        return await mongoModelGetter().findByIdAndUpdate(id, updateData, options).exec();
      } else {
        const idx = localDb[collectionName].findIndex(item => String(item._id) === String(id));
        if (idx === -1) return null;
        
        // Handle mongoose operators like $inc if present
        let currentItem = localDb[collectionName][idx];
        let updatedItem = { ...currentItem };

        if (updateData.$inc) {
          for (let k of Object.keys(updateData.$inc)) {
            updatedItem[k] = (updatedItem[k] || 0) + updateData.$inc[k];
          }
        }
        
        const directUpdates = { ...updateData };
        delete directUpdates.$inc;
        delete directUpdates.$set;
        
        const setUpdates = updateData.$set || {};
        
        // Merge updates
        Object.assign(updatedItem, directUpdates, setUpdates);
        
        localDb[collectionName][idx] = updatedItem;
        saveJsonDb();
        return updatedItem;
      }
    },
    updateOne: async (filter, updateData) => {
      if (isMongo) {
        return await mongoModelGetter().updateOne(filter, updateData).exec();
      } else {
        const item = localDb[collectionName].find(item => matchesFilter(item, filter));
        if (!item) return { nModified: 0 };
        
        const id = item._id;
        const idx = localDb[collectionName].findIndex(i => String(i._id) === String(id));
        
        let updatedItem = { ...item };
        if (updateData.$inc) {
          for (let k of Object.keys(updateData.$inc)) {
            updatedItem[k] = (updatedItem[k] || 0) + updateData.$inc[k];
          }
        }
        
        const directUpdates = { ...updateData };
        delete directUpdates.$inc;
        delete directUpdates.$set;
        
        const setUpdates = updateData.$set || {};
        Object.assign(updatedItem, directUpdates, setUpdates);
        
        localDb[collectionName][idx] = updatedItem;
        saveJsonDb();
        return { nModified: 1, modifiedCount: 1 };
      }
    },
    updateMany: async (filter, updateData) => {
      if (isMongo) {
        return await mongoModelGetter().updateMany(filter, updateData).exec();
      } else {
        let count = 0;
        localDb[collectionName] = localDb[collectionName].map(item => {
          if (matchesFilter(item, filter)) {
            count++;
            let updatedItem = { ...item };
            if (updateData.$inc) {
              for (let k of Object.keys(updateData.$inc)) {
                updatedItem[k] = (updatedItem[k] || 0) + updateData.$inc[k];
              }
            }
            const directUpdates = { ...updateData };
            delete directUpdates.$inc;
            delete directUpdates.$set;
            const setUpdates = updateData.$set || {};
            Object.assign(updatedItem, directUpdates, setUpdates);
            return updatedItem;
          }
          return item;
        });
        if (count > 0) saveJsonDb();
        return { nModified: count, modifiedCount: count };
      }
    },
    findByIdAndDelete: async (id) => {
      if (isMongo) {
        if (!mongoose.Types.ObjectId.isValid(id)) return null;
        return await mongoModelGetter().findByIdAndDelete(id).exec();
      } else {
        const idx = localDb[collectionName].findIndex(item => String(item._id) === String(id));
        if (idx === -1) return null;
        const deleted = localDb[collectionName].splice(idx, 1)[0];
        saveJsonDb();
        return deleted;
      }
    },
    deleteOne: async (filter) => {
      if (isMongo) {
        return await mongoModelGetter().deleteOne(filter).exec();
      } else {
        const idx = localDb[collectionName].findIndex(item => matchesFilter(item, filter));
        if (idx === -1) return { deletedCount: 0 };
        localDb[collectionName].splice(idx, 1);
        saveJsonDb();
        return { deletedCount: 1 };
      }
    },
    deleteMany: async (filter) => {
      if (isMongo) {
        return await mongoModelGetter().deleteMany(filter).exec();
      } else {
        const initialLength = localDb[collectionName].length;
        localDb[collectionName] = localDb[collectionName].filter(item => !matchesFilter(item, filter));
        const deletedCount = initialLength - localDb[collectionName].length;
        if (deletedCount > 0) saveJsonDb();
        return { deletedCount };
      }
    },
    countDocuments: async (filter = {}) => {
      if (isMongo) {
        return await mongoModelGetter().countDocuments(filter).exec();
      } else {
        return localDb[collectionName].filter(item => matchesFilter(item, filter)).length;
      }
    }
  };
};

module.exports = {
  connectDB,
  getIsMongo: () => isMongo,
  Users: createCollectionWrapper('users', () => MongoUser),
  Tasks: createCollectionWrapper('tasks', () => MongoTask),
  Submissions: createCollectionWrapper('submissions', () => MongoSubmission),
  Notifications: createCollectionWrapper('notifications', () => MongoNotification),
  Otps: createCollectionWrapper('otps', () => MongoOtp)
};
