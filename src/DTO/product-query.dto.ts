import { Transform, Type } from 'class-transformer';
import { IsInt, IsString, Max, MaxLength, Min } from 'class-validator';

/** The query string of the product list, for example `?search=apple&page=2`. */
export class ProductQueryDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'Search must be text' })
  @MaxLength(100, { message: 'Search can be up to 100 characters' })
  search: string = '';

  // Query values arrive as text, so "2" is turned into 2 before the checks.
  @Type(() => Number)
  @IsInt({ message: 'Page must be a whole number' })
  @Min(1, { message: 'Page must be 1 or more' })
  @Max(1_000_000, { message: 'Page is too large' })
  page: number = 1;
}
