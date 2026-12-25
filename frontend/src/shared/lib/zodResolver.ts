import type { FieldError, FieldValues, Resolver } from 'react-hook-form';
import type { z } from 'zod';

/**
 * Resolveur Zod v4 natif pour React Hook Form.
 * Zod v4 expose `error.issues` (et non `error.errors` comme Zod v3), ce qui faisait
 * échouer `@hookform/resolvers@4.1.2` avec une `ZodError` non capturée.
 */
export function zodResolver<TFieldValues extends FieldValues>(
  schema: z.ZodType<TFieldValues>,
): Resolver<TFieldValues> {
  return async (values) => {
    const parsed = await schema.safeParseAsync(values);
    if (parsed.success) {
      return {
        values: parsed.data,
        errors: {},
      };
    }

    const fieldErrors: Record<string, FieldError> = {};
    for (const issue of parsed.error.issues) {
      const path = issue.path.join('.');
      if (!path || path in fieldErrors) {
        continue;
      }
      fieldErrors[path] = {
        type: issue.code,
        message: issue.message,
      };
    }

    return {
      values: {},
      errors: fieldErrors,
    } as ReturnType<Resolver<TFieldValues>> extends Promise<infer R> ? R : never;
  };
}
