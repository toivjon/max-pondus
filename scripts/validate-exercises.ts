
import { readFile } from "node:fs/promises";
import Ajv2020 from "ajv/dist/2020.js";

type Side = "LEFT" | "RIGHT" | "BOTH";
type MuscleRole = "primary" | "secondary";

type Catalog = {
  muscleGroups: Record<string, string[]>;
  exercises: Array<{
    variants: Partial<Record<Side, string>>;
    muscles: Record<MuscleRole, string[]>;
    weightMultiplier: number;
  }>;
};

const catalogUrl = new URL("../shared/exercises.json", import.meta.url);
const schemaUrl = new URL("../shared/exercises.schema.json", import.meta.url);

// Read a JSON file from the given URL and parse it into an object.
async function readJson(url: URL): Promise<unknown> {
  return JSON.parse(await readFile(url, "utf8")) as unknown;
}

// Check for reference errors in the exercise catalog, such as duplicate muscles or exercises, and unknown muscles.
function checkReferences(catalog: Catalog): string[] {
  const errors: string[] = [];
  const muscleGroups = new Map<string, string>();
  const exerciseCodes = new Map<string, string>();

  for (const [group, muscles] of Object.entries(catalog.muscleGroups)) {
    for (const muscle of muscles) {
      const previousGroup = muscleGroups.get(muscle);
      if (previousGroup !== undefined) {
        errors.push(`Muscle ${muscle} belongs to both ${previousGroup} and ${group}.`);
      } else {
        muscleGroups.set(muscle, group);
      }
    }
  }

  for (const [index, exercise] of catalog.exercises.entries()) {
    const path = `exercises[${index}]`;
    for (const [side, code] of Object.entries(exercise.variants)) {
      const location = `${path}.variants.${side}`;
      const previousLocation = exerciseCodes.get(code);
      if (previousLocation !== undefined) {
        errors.push(`${location}: Exercise ${code} already defined at ${previousLocation}.`);
      } else {
        exerciseCodes.set(code, location);
      }
    }

    const primary = new Set(exercise.muscles.primary);
    for (const role of ["primary", "secondary"] as const) {
      for (const muscle of exercise.muscles[role]) {
        if (!muscleGroups.has(muscle)) {
          errors.push(`${path}.muscles.${role}: Unknown muscle ${muscle}.`);
        }
        if (role === "secondary" && primary.has(muscle)) {
          errors.push(`${path}: Muscle ${muscle} occurs in both primary and secondary.`);
        }
      }
    }
  }
  return errors;
}

// Validate the exercise catalog against the JSON Schema and check for reference errors.
async function main(): Promise<void> {
  const [schema, catalog] = await Promise.all([
    readJson(schemaUrl),
    readJson(catalogUrl),
  ]);

  const ajv = new Ajv2020({ allErrors: true });
  const validate = ajv.compile<Catalog>(schema);

  if (!validate(catalog)) {
    console.error("Exercise catalog has JSON Schema errors:");
    for (const error of validate.errors ?? []) {
      console.error(`  ${error.instancePath || "/"}: ${error.message}`);
    }
    process.exitCode = 1;
    return;
  }

  const errors = checkReferences(catalog);
  if (errors.length > 0) {
    console.error("Exercise catalog has reference errors:");
    for (const error of errors) {
      console.error(`  ${error}`);
    }
    process.exitCode = 1;
    return;
  }

  const exerciseCount = catalog.exercises.reduce(
    (count, exercise) => count + Object.keys(exercise.variants).length,
    0,
  );
  console.log(`Exercise catalog valid (${exerciseCount} Exercises).`);
}

main().catch((error: unknown) => {
  console.error("Exercise catalog validation failed:", error);
  process.exitCode = 1;
});
