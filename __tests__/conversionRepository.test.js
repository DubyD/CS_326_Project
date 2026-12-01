import { jest } from "@jest/globals";

const Model = {
  find: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findByIdAndDelete: jest.fn(),
};
const isValidObjectId = jest.fn();
jest.unstable_mockModule("mongoose", () => {
  function Schema() {}
  Schema.Types = { ObjectId: "ObjectId" };
  const m = { Schema, model: jest.fn(() => Model), isValidObjectId };
  return { default: m, ...m };
});

const repo = await import("../repositories/conversionRepository.js");
beforeEach(() => jest.resetAllMocks());

test("getAll sorts newest first", async () => {
  const sort = jest.fn().mockResolvedValue([1]);
  Model.find.mockReturnValue({ sort });
  await expect(repo.getAll()).resolves.toEqual([1]);
  expect(Model.find).toHaveBeenCalledWith();
  expect(sort).toHaveBeenCalledWith({ createdAt: -1 });
});

test("getMine filters by owner, newest first", async () => {
  const sort = jest.fn().mockResolvedValue([2]);
  Model.find.mockReturnValue({ sort });
  await expect(repo.getMine("u1")).resolves.toEqual([2]);
  expect(Model.find).toHaveBeenCalledWith({ owner: "u1" });
  expect(sort).toHaveBeenCalledWith({ createdAt: -1 });
});

test("findById returns null for invalid id", async () => {
  isValidObjectId.mockReturnValue(false);
  await expect(repo.findById("bad")).resolves.toBeNull();
  expect(Model.findById).not.toHaveBeenCalled();
});

test("findById returns doc or null", async () => {
  isValidObjectId.mockReturnValue(true);
  Model.findById
    .mockResolvedValueOnce({ id: 1 })
    .mockResolvedValueOnce(undefined);
  await expect(repo.findById("ok")).resolves.toEqual({ id: 1 });
  await expect(repo.findById("ok")).resolves.toBeNull();
});

test("create passes only known fields, including owner", async () => {
  await repo.create({
    language: "c",
    sourceCode: "s",
    convertedCode: "o",
    owner: "u1",
    extra: 1,
  });
  expect(Model.create).toHaveBeenCalledWith({
    language: "c",
    sourceCode: "s",
    convertedCode: "o",
    owner: "u1",
  });
});

test("updateById uses returnDocument and validators", async () => {
  isValidObjectId.mockReturnValue(true);
  await repo.updateById("id", { language: "c" });
  expect(Model.findByIdAndUpdate).toHaveBeenCalledWith(
    "id",
    { language: "c" },
    { returnDocument: "after", runValidators: true },
  );
});

test("removeById deletes", async () => {
  isValidObjectId.mockReturnValue(true);
  await repo.removeById("id");
  expect(Model.findByIdAndDelete).toHaveBeenCalledWith("id");
});


test.each(["bad", "", null, undefined])(
  "updateById rejects invalid ID %p",
  async (id) => {
    isValidObjectId.mockReturnValue(false);
    await expect(repo.updateById(id, { language: "c" })).resolves.toBeNull();
    expect(isValidObjectId).toHaveBeenCalledWith(id);
    expect(Model.findByIdAndUpdate).not.toHaveBeenCalled();
  }
);

test.each(["bad", "", null, undefined])(
  "removeById rejects invalid ID %p",
  async (id) => {
    isValidObjectId.mockReturnValue(false);
    await expect(repo.removeById(id)).resolves.toBeNull();
    expect(isValidObjectId).toHaveBeenCalledWith(id);
    expect(Model.findByIdAndDelete).not.toHaveBeenCalled();
  }
);

test("updateById passes an empty update object correctly", async () => {
  isValidObjectId.mockReturnValue(true);
  Model.findByIdAndUpdate.mockResolvedValue({ id: "id" });

  await expect(repo.updateById("id", {})).resolves.toEqual({ id: "id" });

  expect(Model.findByIdAndUpdate).toHaveBeenCalledWith(
    "id",
    {},
    { returnDocument: "after", runValidators: true }
  );
});
