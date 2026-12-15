import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import type { Request, Response } from 'express';
import { UserService } from 'src/user/service/user.service';
import { UserController } from './user.controller';

describe('UserController login', () => {
  // Stand-ins for the real service, so no database or bcrypt is needed.
  const userService = {
    findUserByUsername: jest.fn(),
    comparePasswords: jest.fn(),
  };
  const jwtService = new JwtService({ secret: 'test-secret' });
  let controller: UserController;

  beforeEach(async () => {
    jest.resetAllMocks();
    const module = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        { provide: UserService, useValue: userService },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();
    controller = module.get(UserController);
  });

  async function login(username: string, password: string, saveError?: Error) {
    const session = {
      token: undefined as string | undefined,
      save: jest.fn((done: (error?: Error) => void) => done(saveError)),
      destroy: jest.fn((done: () => void) => done()),
    };
    const redirect = jest.fn<void, [string]>();

    await controller.login(
      { username, password },
      { redirect } as unknown as Response,
      { session } as unknown as Request,
    );
    return { session, redirect };
  }

  it('logs in with the correct password', async () => {
    userService.findUserByUsername.mockResolvedValue({
      username: 'alice',
      password: 'stored-hash',
    });
    userService.comparePasswords.mockResolvedValue(true);

    const { session, redirect } = await login('alice', 'secret');

    expect(userService.comparePasswords).toHaveBeenCalledWith(
      'secret',
      'stored-hash',
    );
    expect(jwtService.verify(session.token!)).toMatchObject({
      username: 'alice',
    });
    expect(redirect).toHaveBeenCalledTimes(1);
    expect(redirect).toHaveBeenCalledWith('/mystore/home');
  });

  it('rejects a wrong password', async () => {
    userService.findUserByUsername.mockResolvedValue({
      username: 'alice',
      password: 'stored-hash',
    });
    userService.comparePasswords.mockResolvedValue(false);

    const { session, redirect } = await login('alice', 'wrong');

    expect(session.token).toBeUndefined();
    expect(session.destroy).toHaveBeenCalled();
    expect(redirect).toHaveBeenCalledTimes(1);
    expect(redirect.mock.calls[0][0]).toMatch(
      /^\/mystore\/login\?message=Invalid/,
    );
  });

  it('rejects an unknown user without checking a password', async () => {
    userService.findUserByUsername.mockResolvedValue(null);

    const { session, redirect } = await login('nobody', 'secret');

    expect(userService.comparePasswords).not.toHaveBeenCalled();
    expect(session.token).toBeUndefined();
    expect(redirect).toHaveBeenCalledTimes(1);
    expect(redirect.mock.calls[0][0]).toMatch(
      /^\/mystore\/login\?message=Not a registered user/,
    );
  });

  it('shows an error when the session cannot be saved', async () => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
    userService.findUserByUsername.mockResolvedValue({
      username: 'alice',
      password: 'stored-hash',
    });
    userService.comparePasswords.mockResolvedValue(true);

    const { redirect } = await login('alice', 'secret', new Error('db down'));

    expect(redirect).toHaveBeenCalledTimes(1);
    expect(redirect.mock.calls[0][0]).toMatch(
      /^\/mystore\/login\?message=Could not log in/,
    );
  });
});
