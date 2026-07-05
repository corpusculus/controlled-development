import Ajv2020Module, { type ErrorObject, type ValidateFunction } from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";
import { join } from "node:path";
import { readJson } from "../shared/io.js";

const schemaFiles = {
  system: "system.schema.json",
  capability: "capability.schema.json",
  authorization: "change-authorization.schema.json",
  traceability: "traceability.schema.json",
  report: "verification-report.schema.json"
} as const;

export type SchemaName = keyof typeof schemaFiles;

export class ArtifactValidator {
  private constructor(private readonly validators: Record<SchemaName, ValidateFunction>) {}

  static async create(schemaDirectory: string): Promise<ArtifactValidator> {
    const Ajv2020 = Ajv2020Module.default;
    const addFormats = addFormatsModule.default;
    const ajv = new Ajv2020({ allErrors: true, strict: true });
    addFormats(ajv);
    const validators = {} as Record<SchemaName, ValidateFunction>;
    for (const [name, file] of Object.entries(schemaFiles) as Array<[SchemaName, string]>) {
      const schema = await readJson<Record<string, unknown>>(join(schemaDirectory, file));
      validators[name] = ajv.compile(schema);
    }
    return new ArtifactValidator(validators);
  }

  validate(name: SchemaName, value: unknown): void {
    const validate = this.validators[name];
    if (validate(value)) return;
    throw new Error(formatValidationErrors(name, validate.errors ?? []));
  }
}

function formatValidationErrors(name: string, errors: ErrorObject[]): string {
  const details = errors
    .map((error) => `${error.instancePath || "/"} ${error.message ?? "is invalid"}`)
    .join("; ");
  return `${name} validation failed: ${details}`;
}
