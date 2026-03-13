import { createContainer } from "@evyweb/ioctopus"

import "reflect-metadata"
import { Container } from "inversify"
import { DI_RETURN_TYPES, DI_SYMBOLS } from "./types"
import { registerAuthModule, registerEmailModule } from "./modules"

// const AppContainer = new Container({ defaultScope: "Singleton" });
const ApplicationContainer = createContainer()

// const initializeContainer = () => {
//   AppContainer.load(AuthModule);
//   AppContainer.load(EmailModule);
// };

registerAuthModule(ApplicationContainer)
registerEmailModule(ApplicationContainer)

// initializeContainer();

export const getInjection = <K extends keyof typeof DI_SYMBOLS>(
  symbol: K
): DI_RETURN_TYPES[K] => {
  return ApplicationContainer.get(DI_SYMBOLS[symbol])
}
