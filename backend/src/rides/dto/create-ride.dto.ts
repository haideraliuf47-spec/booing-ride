import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateRideDto {
  @IsString()
  @MinLength(3, { message: 'pickupLocation must be at least 3 characters' })
  @MaxLength(200, { message: 'pickupLocation must be at most 200 characters' })
  pickupLocation: string;

  @IsString()
  @MinLength(3, { message: 'dropLocation must be at least 3 characters' })
  @MaxLength(200, { message: 'dropLocation must be at most 200 characters' })
  dropLocation: string;
}
