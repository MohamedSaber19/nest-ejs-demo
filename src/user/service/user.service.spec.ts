import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from 'src/entities/user';
import { UserService } from './user.service';

describe('UserService', () => {
  const repository = {
    create: jest.fn((user: Partial<User>) => user),
    save: jest.fn((user: Partial<User>) => Promise.resolve(user)),
  };
  let service: UserService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: getRepositoryToken(User), useValue: repository },
      ],
    }).compile();
    service = module.get(UserService);
  });

  it('saves only the username and a hashed password', async () => {
    const body = { id: 1, username: 'alice', password: 'secret' };

    const saved = await service.createUser(body);

    expect(Object.keys(saved).sort()).toEqual(['password', 'username']);
    expect(saved.password).not.toBe('secret');
    await expect(
      service.comparePasswords('secret', saved.password),
    ).resolves.toBe(true);
  });
});
