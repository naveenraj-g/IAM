import { Controller, Get, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { auth } from '../auth';
import {
  oauthProviderOpenIdConfigMetadata,
  oauthProviderAuthServerMetadata,
} from '@better-auth/oauth-provider';

@Controller('.well-known')
export class WellKnownController {
  @Get('openid-configuration')
  async openidConfig(@Req() req: Request, @Res() res: Response) {
    const handler = oauthProviderOpenIdConfigMetadata(auth);
    const response = await handler(req as any);
    const body = await response.text();

    res.status(response.status);
    res.set(Object.fromEntries(response.headers));
    res.send(body);
  }
  @Get('oauth-authorization-server')
  async oauthServer(@Req() req: Request, @Res() res: Response) {
    const handler = oauthProviderAuthServerMetadata(auth);
    const response = await handler(req as any);
    const body = await response.text();

    res.status(response.status);
    res.set(Object.fromEntries(response.headers));
    res.send(body);
  }
}
