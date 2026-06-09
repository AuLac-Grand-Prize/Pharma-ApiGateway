import { Body, Controller, Post } from "@nestjs/common";
import { Roles } from "../../common/decorators/roles.decorator";

@Controller("fhir")
@Roles("DS_TRUONG", "BV")
export class FhirController {
  // TODO: implement FHIR R4 mappers (Patient, MedicationRequest, MedicationStatement, Observation)
  @Post("medication-request")
  importMedicationRequest(@Body() body: unknown) {
    return { received: true, body };
  }
}
