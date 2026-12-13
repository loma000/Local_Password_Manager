from pydantic import BaseModel, Field


class SignupBody(BaseModel):
    username: str = Field(min_length=3, max_length=32)
    password: str = Field(min_length=12)


class LoginBody(BaseModel):
    username: str = Field(min_length=3, max_length=32)
    password: str = Field(min_length=12)


class SecretBody(BaseModel):
    site: str = Field()
    username: str = Field()
    password: str = Field()


class DeleteSecretBody(BaseModel):
    entry_id: str = Field(coerce_numbers_to_str=True)


class PutSecretBody(BaseModel):
    entry_id: str = Field(coerce_numbers_to_str=True)
    new_site: str = Field()
    new_username: str = Field()
    new_password: str = Field()
