function NewElementButton({onClick, buttonName}) {
  return (
    <>
      <button className="create" onClick={onClick}>
        {buttonName}
      </button>
    </>
  )
}

export default NewElementButton