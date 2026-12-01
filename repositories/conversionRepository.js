import mongoose from "mongoose";

const conversionSchema = new mongoose.Schema(
  {
    language: { type: String, required: true },
    sourceCode: { type: String, required: true },
    convertedCode: { type: String, required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

const Conversion = mongoose.model("Conversion", conversionSchema);

export const getAll = async () =>
  Conversion.find().sort({ createdAt: -1 });

export const getMine = async (userId) =>
  Conversion.find({ owner: userId }).sort({ createdAt: -1 });

export const findById = async (id) => {
  if (!mongoose.isValidObjectId(id)) return null;
  return (await Conversion.findById(id)) ?? null;
};

export const create = async ({ language, sourceCode, convertedCode, owner }) =>
  Conversion.create({ language, sourceCode, convertedCode, owner });

export const updateById = async (id, fields) => {
  if (!mongoose.isValidObjectId(id)) return null;

  return Conversion.findByIdAndUpdate(id, fields, {
    returnDocument: "after",
    runValidators: true,
  });
};

export const removeById = async (id) => {
  if (!mongoose.isValidObjectId(id)) return null;

  return Conversion.findByIdAndDelete(id);
};
