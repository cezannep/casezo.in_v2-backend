import { Advocate, AdvocateDocument } from '../schema/advocate.schema.js';

export interface IAdvocateRepository {
  create(data: Partial<Advocate>): Promise<AdvocateDocument>;

  findById(id: string): Promise<AdvocateDocument | null>;

  findAll(): Promise<AdvocateDocument[]>;

  updateOne(
    id: string,
    data: Partial<AdvocateDocument>,
  ): Promise<AdvocateDocument | null>;

  deleteById(id: string): Promise<AdvocateDocument | null>;

  findByEmail(email: string): Promise<AdvocateDocument | null>;

  findByEnrollmentNumber(
    enrollmentNumber: string,
  ): Promise<AdvocateDocument | null>;
}
