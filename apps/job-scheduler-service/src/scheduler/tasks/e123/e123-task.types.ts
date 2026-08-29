export type E123JobPayload = {
  corpID: string; //
  agentID: string; //
  productID: string; //
  createdMemberID: string; //
  policyNumber: string; //
};

export type E123CheckSignatureStatusResponse = {
  SUCCESS: boolean;
  SIGNATUREEXISTS: {
    A: string;
    EXISTS: number;
    MEMBERID: string;
  };
};

export type E123CompleteEnrolmentResponse = {
  SUCCESS: boolean;
  PRODUCT: any[];
  TRANSACTION: {
    SUCCESS: boolean;
    AMOUNT: string;
    TRANSACTIONID: string;
    RESPONSE: string;
    AUTHCODE: string;
  };
  DEPENDENTS: [];
  MEMBER: { ID: string; NAME: string };
};
