import { Body, Controller, Post } from "@nestjs/common";

@Controller("fhir")
export class FhirController {
  // TODO: implement FHIR R4 mappers (Patient, MedicationRequest, MedicationStatement, Observation)
  @Post("medication-request")
  importMedicationRequest(@Body() body: unknown) {
    return { received: true, body };
  }
}
